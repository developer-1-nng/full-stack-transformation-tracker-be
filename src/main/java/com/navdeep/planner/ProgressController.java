package com.navdeep.planner;

import java.util.Optional;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private static final int MAX_CHARS = 500_000;

    private final ProgressRepository repository;

    public ProgressController(ProgressRepository repository) {
        this.repository = repository;
    }

    /** 200 + the saved JSON, or 204 if nothing has been saved yet. */
    @GetMapping
    public ResponseEntity<String> get(Authentication auth) {
        Optional<Progress> saved = repository.findById(auth.getName());
        if (saved.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(saved.get().getData());
    }

    /** Replaces the saved state with the request body (a JSON object). */
    @PutMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> put(Authentication auth, @RequestBody String body) {
        String json = body.trim();
        if (json.length() > MAX_CHARS || !json.startsWith("{") || !json.endsWith("}")) {
            return ResponseEntity.badRequest().build();
        }
        repository.save(new Progress(auth.getName(), json));
        return ResponseEntity.noContent().build();
    }
}
