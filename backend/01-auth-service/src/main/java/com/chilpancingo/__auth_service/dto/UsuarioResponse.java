package com.chilpancingo.__auth_service.dto;

import java.time.LocalDateTime;

import lombok.*;

@Getter
@Setter
public class UsuarioResponse {

    private Long id;
    private String nombre;
    private String email;
    private String telefono;
    private String rol;
    private LocalDateTime fechaRegistro;
    private Boolean estado;

    // getters y setters
}