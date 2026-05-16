package com.chilpancingo.__incidencias_service.repository;

import com.chilpancingo.__incidencias_service.entity.ReporteIncidencia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReporteIncidenciaRepository extends JpaRepository<ReporteIncidencia, Long> {

	List<ReporteIncidencia> findByIncidenciaId(Long incidenciaId);

	List<ReporteIncidencia> findByReporteId(Long reporteId);

	boolean existsByReporteId(Long reporteId);
}