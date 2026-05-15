package com.chilpancingo.__incidencias_service.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import com.chilpancingo.__incidencias_service.entity.*;

public interface HistorialRepository extends JpaRepository<Historial, Long> {
}