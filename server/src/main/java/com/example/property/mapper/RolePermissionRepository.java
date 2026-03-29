package com.example.property.mapper;

import com.example.property.entity.RolePermission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {
    List<RolePermission> findByRoleIdIn(Collection<Long> roleIds);
    List<RolePermission> findByRoleId(Long roleId);
    void deleteByRoleId(Long roleId);
}
