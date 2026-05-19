package com.chilpancingo.__incidencias_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.chilpancingo.__incidencias_service.entity.Bitacora;

public interface BitacoraRepository extends JpaRepository<Bitacora, Long> {

    List<Bitacora> findByUsuarioId(Long usuarioId);

    List<Bitacora> findByReporteId(Long reporteId);

    List<Bitacora> findByIncidenciaId(Long incidenciaId);

    List<Bitacora> findByModulo(String modulo);

    @Query(value = """
        SELECT DISTINCT b.reporte_id
        FROM bitacora b
        WHERE b.usuario_id = :usuarioId
          AND b.reporte_id IS NOT NULL
    """, nativeQuery = true)
    List<Long> findIdsReportesAtendidosPorUsuario(Long usuarioId);
}
