package com.chilpancingo.__incidencias_service.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "reporte_incidencia")
@Getter @Setter
public class ReporteIncidencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long reporteId;
    private Long incidenciaId;
}