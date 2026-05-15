package com.chilpancingo.__ubicacion_service.repository;


import com.chilpancingo.__ubicacion_service.entity.Ubicacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UbicacionRepository extends JpaRepository<Ubicacion, Long> {

    List<Ubicacion> findByColonia(String colonia);
}