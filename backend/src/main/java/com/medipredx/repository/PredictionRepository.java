package com.medipredx.repository;

import com.medipredx.entity.Prediction;
import com.medipredx.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    Page<Prediction> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    List<Prediction> findByUserOrderByCreatedAtDesc(User user);
    Optional<Prediction> findByIdAndUser(Long id, User user);

    long countByUser(User user);
    long countByUserAndRiskLevel(User user, String riskLevel);

    @Query("SELECT COUNT(p) FROM Prediction p WHERE p.createdAt >= :since")
    long countSince(LocalDateTime since);

    @Query("SELECT p.diseaseName, COUNT(p) FROM Prediction p GROUP BY p.diseaseName ORDER BY COUNT(p) DESC")
    List<Object[]> countByDiseaseGroup();

    @Query("SELECT p.riskLevel, COUNT(p) FROM Prediction p GROUP BY p.riskLevel")
    List<Object[]> countByRiskLevelGroup();

    @Query("SELECT p.riskLevel, COUNT(p) FROM Prediction p WHERE p.user = :user GROUP BY p.riskLevel")
    List<Object[]> countUserRiskLevelGroup(User user);

    @Query("SELECT p.disease.category, COUNT(p) FROM Prediction p WHERE p.user = :user GROUP BY p.disease.category")
    List<Object[]> countUserCategoryGroup(User user);

    @Query("SELECT p.disease.category, COUNT(p) FROM Prediction p GROUP BY p.disease.category")
    List<Object[]> countAllCategoryGroup();
}
