package itch.solis.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import itch.solis.entity.Notificacion;

public interface NotificacionRepository extends JpaRepository<Notificacion, Long> {

    List<Notificacion> findByUsuarioIdOrderByFechaDesc(Long usuarioId);

    List<Notificacion> findByUsuarioIdAndLeidaFalseOrderByFechaDesc(Long usuarioId);

    List<Notificacion> findByReporteId(Long reporteId);

    List<Notificacion> findByIncidenciaId(Long incidenciaId);
}