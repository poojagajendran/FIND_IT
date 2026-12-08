package com.lostfound.lostfound.dto;

public class AuthResponse {
    private String token;
    private Long id;
    private String name;
    private String email;
    private String role;
    private String founderId;

    public AuthResponse(String token, Long id, String name, String email, String role, String founderId) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.founderId = founderId;
    }

    public String getToken() { return token; }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public String getFounderId() { return founderId; }
}
