
package com.bugtrack.controller;

import com.bugtrack.entity.Bug;
import com.bugtrack.service.BugService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bugs")
public class BugController {

    private final BugService bugService;

    public BugController(BugService bugService) {
        this.bugService = bugService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Bug createBug(@Valid @RequestBody Bug bug) {
        return bugService.createBug(bug);
    }

    @GetMapping
    public List<Bug> getAllBugs() {
        return bugService.getAllBugs();
    }

    @GetMapping("/{id}")
    public Bug getBugById(@PathVariable Long id) {
        return bugService.getBugById(id);
    }

    @PutMapping("/{id}")
    public Bug updateBug(
            @PathVariable Long id,
            @Valid @RequestBody Bug bug) {

        return bugService.updateBug(id, bug);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBug(@PathVariable Long id) {
        bugService.deleteBug(id);
    }

    @GetMapping("/status/{status}")
    public List<Bug> getBugsByStatus(
            @PathVariable String status) {

        return bugService.getBugsByStatus(status);
    }

    @GetMapping("/priority/{priority}")
    public List<Bug> getBugsByPriority(
            @PathVariable String priority) {

        return bugService.getBugsByPriority(priority);
    }

    @GetMapping("/search")
    public List<Bug> searchBugs(
            @RequestParam String keyword) {

        return bugService.searchBugs(keyword);
    }

    @GetMapping("/stats")
    public Map<String, Long> getDashboardStats() {
        return bugService.getDashboardStats();
    }
}