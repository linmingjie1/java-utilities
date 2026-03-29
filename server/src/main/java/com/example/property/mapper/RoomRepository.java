package com.example.property.mapper;

import com.example.property.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByDeletedAtIsNull();
    Optional<Room> findByRoomNoAndDeletedAtIsNull(String roomNo);
}
