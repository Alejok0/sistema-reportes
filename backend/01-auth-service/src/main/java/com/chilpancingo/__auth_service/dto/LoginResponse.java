package com.chilpancingo.__auth_service.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class LoginResponse {

    private String token;
    private Long usuarioId;
    private String nombre;
    private String email;
    private String rol;
}