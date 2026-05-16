package com.chilpancingo.__incidencias_service.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "bitacora")
@Getter
@Setter
public class Bitacora {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long usuarioId;
    private String modulo;
    private String accion;
    private String descripcion;
    private Long reporteId;
    private Long incidenciaId;
    private LocalDateTime fecha;
}