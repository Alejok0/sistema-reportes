package com.chilpancingo.__auth_service.service;

import com.chilpancingo.__auth_service.dto.LoginRequest;
import com.chilpancingo.__auth_service.dto.LoginResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
}