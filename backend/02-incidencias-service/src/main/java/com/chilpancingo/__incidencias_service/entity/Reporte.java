package com.chilpancingo.__incidencias_service.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "reporte")
@Getter @Setter
public class Reporte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long usuarioId;
    private Long ubicacionId;
    private String descripcion;
    private LocalDateTime fecha;
    private String estado;
    private Long idMotivoCierre;
    private LocalDateTime fechaCierre;
}
