package com.chilpancingo.__incidencias_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chilpancingo.__incidencias_service.entity.Bitacora;

public interface BitacoraRepository extends JpaRepository<Bitacora, Long> {

    List<Bitacora> findByUsuarioId(Long usuarioId);

    List<Bitacora> findByReporteId(Long reporteId);

    List<Bitacora> findByIncidenciaId(Long incidenciaId);

    List<Bitacora> findByModulo(String modulo);
}