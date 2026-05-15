package com.chilpancingo.__gestion_service.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "personal")
@Getter
@Setter
public class Personal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    private String puesto;

    private Long idDepartamento;

    // getters y setters
}