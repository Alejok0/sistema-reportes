package com.chilpancingo.__ubicacion_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UbicacionResponse {

    private Long id;
    private Double latitud;
    private Double longitud;
    private String direccion;
    private String colonia;

    // getters y setters
}
