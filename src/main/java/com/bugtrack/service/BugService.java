
package com.bugtrack.service;

import com.bugtrack.entity.Bug;
import com.bugtrack.repository.BugRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@Service
public class BugService {

    private final BugRepository bugRepository;

    public BugService(BugRepository bugRepository) {
        this.bugRepository = bugRepository;
    }

    public Bug createBug(Bug bug) {
        Bug newBug = new Bug();

        newBug.setTitle(bug.getTitle());
        newBug.setDescription(bug.getDescription());
        newBug.setReportedBy(bug.getReportedBy());
        newBug.setAssignedTo(bug.getAssignedTo());
        newBug.setSeverity(bug.getSeverity());
        newBug.setPriority(bug.getPriority());
        newBug.setStatus("OPEN");

        return bugRepository.save(newBug);
    }

    public List<Bug> getAllBugs() {
        return bugRepository.findAll();
    }

    public Bug getBugById(Long id) {
        return bugRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bug not found with ID: " + id));
    }

    public Bug updateBug(Long id, Bug updatedBug) {

        Bug existingBug = getBugById(id);

        existingBug.setTitle(updatedBug.getTitle());
        existingBug.setDescription(updatedBug.getDescription());
        existingBug.setReportedBy(updatedBug.getReportedBy());
        existingBug.setAssignedTo(updatedBug.getAssignedTo());
        existingBug.setSeverity(updatedBug.getSeverity());
        existingBug.setPriority(updatedBug.getPriority());
        existingBug.setStatus(updatedBug.getStatus());

        return bugRepository.save(existingBug);
    }

    public void deleteBug(Long id) {
        Bug bug = getBugById(id);
        bugRepository.delete(bug);
    }

    public List<Bug> getBugsByStatus(String status) {
        return bugRepository.findByStatus(status);
    }

    public List<Bug> getBugsByPriority(String priority) {
        return bugRepository.findByPriority(priority);
    }

    public List<Bug> searchBugs(String keyword) {
        return bugRepository
                .findByTitleContainingIgnoreCase(keyword);
    }

    public Map<String, Long> getDashboardStats() {

        Map<String, Long> stats = new LinkedHashMap<>();

        stats.put("total", bugRepository.count());
        stats.put("open", bugRepository.countByStatus("OPEN"));
        stats.put("inProgress",
                bugRepository.countByStatus("IN_PROGRESS"));
        stats.put("fixed", bugRepository.countByStatus("FIXED"));
        stats.put("closed", bugRepository.countByStatus("CLOSED"));

        return stats;
    }
}