package com.vpa.requestmgr.controller;

import com.vpa.requestmgr.model.RequestItem;
import com.vpa.requestmgr.model.RequestComment;
import com.vpa.requestmgr.model.RequestTimelineItem;
import com.vpa.requestmgr.repository.RequestRepository;
import com.vpa.requestmgr.repository.CommentRepository;
import com.vpa.requestmgr.repository.TimelineRepository;
import com.vpa.requestmgr.service.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/requests")
@Validated
@CrossOrigin(origins = "*")
public class RequestController {

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private TimelineRepository timelineRepository;

    @Autowired
    private AuditLogService auditLogService;

    // 1. Get Requests (With pagination, sorting, search, role filters)
    @GetMapping
    public ResponseEntity<?> getAllRequests(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "createdDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortOrder,
            @AuthenticationPrincipal UserDetails currentUser) {

        // If employee, enforce they can only see their own requests
        String userEmail = currentUser.getUsername();
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<RequestItem> requests;
        if (isAdmin) {
            requests = requestRepository.findRequestsWithFilters(search, category, priority, status, sortBy, sortOrder);
        } else {
            requests = requestRepository.findRequestsByEmployeeEmailAndFilters(userEmail, search, category, priority, status, sortBy, sortOrder);
        }

        return ResponseEntity.ok(requests);
    }

    // 2. Get Request Details
    @GetMapping("/{id}")
    public ResponseEntity<?> getRequestById(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails currentUser) {

        Optional<RequestItem> requestOpt = requestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Request not found");
        }

        RequestItem request = requestOpt.get();
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        // Enforce employee boundary
        if (!isAdmin && !request.getEmployeeEmail().equals(currentUser.getUsername())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied to this request profile");
        }

        return ResponseEntity.ok(request);
    }

    // 3. Create Request
    @PostMapping
    @Transactional
    public ResponseEntity<?> createRequest(
            @Valid @RequestBody RequestItem requestDto,
            @AuthenticationPrincipal UserDetails currentUser,
            HttpServletRequest clientRequest) {

        if (requestDto.getSubject().length() > 200) {
            return ResponseEntity.badRequest().body("Subject cannot exceed 200 characters");
        }
        if (requestDto.getDescription().length() > 2000) {
            return ResponseEntity.badRequest().body("Description cannot exceed 2000 characters");
        }

        // Populate Audit & Submitting Employee Details
        requestDto.setRequestId("REQ" + (5000 + (int)(Math.random() * 10000)));
        requestDto.setEmployeeEmail(currentUser.getUsername());
        requestDto.setStatus("Pending");
        requestDto.setCreatedDate(LocalDateTime.now());
        requestDto.setUpdatedDate(LocalDateTime.now());

        RequestItem savedRequest = requestRepository.save(requestDto);

        // Append to Timeline
        RequestTimelineItem initialTimeline = new RequestTimelineItem();
        initialTimeline.setRequest(savedRequest);
        initialTimeline.setStatus("Pending");
        initialTimeline.setUpdatedBy(currentUser.getUsername());
        initialTimeline.setTimestamp(LocalDateTime.now());
        initialTimeline.setNotes("Internal request registered successfully");
        timelineRepository.save(initialTimeline);

        // Record Audit Activity
        auditLogService.logAction(
                currentUser.getUsername(),
                "Submitted Request " + savedRequest.getRequestId() + ": " + savedRequest.getSubject(),
                clientRequest
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(savedRequest);
    }

    // 4. Update Request (Only if Pending or Returned for Changes)
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<?> updateRequest(
            @PathVariable String id,
            @Valid @RequestBody RequestItem updateDto,
            @AuthenticationPrincipal UserDetails currentUser,
            HttpServletRequest clientRequest) {

        Optional<RequestItem> requestOpt = requestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        RequestItem request = requestOpt.get();

        // Enforce employee owner check
        if (!request.getEmployeeEmail().equals(currentUser.getUsername())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Permission denied");
        }

        // Enforce status state rule
        String status = request.getStatus();
        if (!"Pending".equals(status) && !"Returned for Changes".equals(status)) {
            return ResponseEntity.badRequest().body("Requests can only be updated when 'Pending' or 'Returned for Changes'");
        }

        // Update properties
        request.setSubject(updateDto.getSubject());
        request.setDescription(updateDto.getDescription());
        request.setCategory(updateDto.getCategory());
        request.setPriority(updateDto.getPriority());
        request.setAttachment(updateDto.getAttachment());
        request.setStatus("Pending"); // reset state back to pending for approval
        request.setUpdatedDate(LocalDateTime.now());

        RequestItem updated = requestRepository.save(request);

        // Append Revisions Log in Timeline
        RequestTimelineItem timeline = new RequestTimelineItem();
        timeline.setRequest(updated);
        timeline.setStatus("Pending");
        timeline.setUpdatedBy(currentUser.getUsername());
        timeline.setTimestamp(LocalDateTime.now());
        timeline.setNotes("Employee submitted revisions: " + updateDto.getSubject());
        timelineRepository.save(timeline);

        auditLogService.logAction(currentUser.getUsername(), "Updated request revisions for " + id, clientRequest);

        return ResponseEntity.ok(updated);
    }

    // 5. Admin Actions (Approve, Reject, Assign, etc.)
    @PutMapping("/{id}/action")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> performAdminAction(
            @PathVariable String id,
            @RequestParam String action,
            @RequestParam(required = false) String remarks,
            @AuthenticationPrincipal UserDetails currentUser,
            HttpServletRequest clientRequest) {

        Optional<RequestItem> requestOpt = requestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        RequestItem request = requestOpt.get();
        String targetStatus;

        switch (action) {
            case "Assign":
                targetStatus = "Assigned";
                break;
            case "Approve":
                targetStatus = "Approved";
                break;
            case "Reject":
                targetStatus = "Rejected";
                break;
            case "Return for Changes":
                targetStatus = "Returned for Changes";
                break;
            case "Mark Completed":
                targetStatus = "Completed";
                break;
            case "In Progress":
                targetStatus = "In Progress";
                break;
            default:
                return ResponseEntity.badRequest().body("Unsupported workflow action");
        }

        request.setStatus(targetStatus);
        request.setRemarks(remarks);
        request.setUpdatedDate(LocalDateTime.now());
        requestRepository.save(request);

        // Add timeline record
        RequestTimelineItem timeline = new RequestTimelineItem();
        timeline.setRequest(request);
        timeline.setStatus(targetStatus);
        timeline.setUpdatedBy(currentUser.getUsername());
        timeline.setTimestamp(LocalDateTime.now());
        timeline.setNotes(remarks != null ? remarks : "Action " + action + " executed by Admin");
        timelineRepository.save(timeline);

        auditLogService.logAction(
                currentUser.getUsername(),
                "Updated request status of " + id + " to " + targetStatus,
                clientRequest
        );

        return ResponseEntity.ok(request);
    }

    // 6. Post Comment on Request
    @PostMapping("/{id}/comments")
    @Transactional
    public ResponseEntity<?> addComment(
            @PathVariable String id,
            @RequestBody RequestComment commentDto,
            @AuthenticationPrincipal UserDetails currentUser) {

        Optional<RequestItem> requestOpt = requestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        RequestItem request = requestOpt.get();
        boolean isAdmin = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        // Validate authority
        if (!isAdmin && !request.getEmployeeEmail().equals(currentUser.getUsername())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        commentDto.setRequest(request);
        commentDto.setAuthorEmail(currentUser.getUsername());
        commentDto.setTimestamp(LocalDateTime.now());

        RequestComment savedComment = commentRepository.save(commentDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedComment);
    }
}
