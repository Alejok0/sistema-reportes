package com.chilpancingo.__auth_service.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.chilpancingo.__auth_service.dto.LoginRequest;
import com.chilpancingo.__auth_service.dto.LoginResponse;
import com.chilpancingo.__auth_service.service.AuthService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService service;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return service.login(request);
    }
}