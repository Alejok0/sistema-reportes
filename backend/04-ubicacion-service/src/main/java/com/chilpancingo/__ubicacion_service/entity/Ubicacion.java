package com.chilpancingo.__ubicacion_service.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ubicacion")
@Getter
@Setter
public class Ubicacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double latitud;

    private Double longitud;

    private String direccion;

    private String colonia;

    // getters y setters
}