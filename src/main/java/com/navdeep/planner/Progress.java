package com.navdeep.planner;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** One row per user: the planner's whole state stored as a JSON string. */
@Entity
@Table(name = "progress")
public class Progress {

    @Id
    private String owner;

    @Column(nullable = false, length = 1_000_000)
    private String data;

    @Column(nullable = false)
    private Instant updatedAt;

    protected Progress() {
    }

    public Progress(String owner, String data) {
        this.owner = owner;
        this.data = data;
        this.updatedAt = Instant.now();
    }

    public String getOwner() {
        return owner;
    }

    public String getData() {
        return data;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
