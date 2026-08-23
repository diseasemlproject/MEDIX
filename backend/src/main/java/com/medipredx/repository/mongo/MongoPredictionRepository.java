package com.medipredx.repository.mongo;

import com.medipredx.entity.mongo.PredictionDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MongoPredictionRepository extends MongoRepository<PredictionDocument, String> {
    List<PredictionDocument> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    List<PredictionDocument> findByDiseaseCode(String diseaseCode);
}
