package com.chilpancingo.__incidencias_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chilpancingo.__incidencias_service.entity.EvidenciaReporte;

public interface EvidenciaReporteRepository extends JpaRepository<EvidenciaReporte, Long> {

    List<EvidenciaReporte> findByReporteId(Long reporteId);
}