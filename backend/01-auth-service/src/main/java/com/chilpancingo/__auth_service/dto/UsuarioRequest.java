package com.chilpancingo.__auth_service.dto;

import lombok.*;

@Getter
@Setter
public class UsuarioRequest {

    private String nombre;
    private String email;
    private String contrasena;
    private String telefono;
    private Long rolId;
    private Boolean estado;

    // getters y setters
}