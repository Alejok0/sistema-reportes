package com.chilpancingo.__auth_service.repository;

import com.chilpancingo.__auth_service.entity.Rol;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RolRepository extends JpaRepository<Rol, Long> {
}