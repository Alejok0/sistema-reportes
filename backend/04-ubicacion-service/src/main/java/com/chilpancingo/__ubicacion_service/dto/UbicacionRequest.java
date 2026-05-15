package com.chilpancingo.__ubicacion_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UbicacionRequest {

    private Double latitud;
    private Double longitud;
    private String direccion;
    private String colonia;

    // getters y setters
}