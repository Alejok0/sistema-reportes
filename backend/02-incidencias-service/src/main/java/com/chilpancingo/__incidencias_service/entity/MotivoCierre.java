package com.chilpancingo.__incidencias_service.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "motivo_cierre")
@Getter @Setter
public class MotivoCierre {

    @Id
    private Long id;
    private String descripcion;
}