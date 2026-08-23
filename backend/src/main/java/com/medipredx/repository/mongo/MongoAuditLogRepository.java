package com.medipredx.repository.mongo;

import com.medipredx.entity.mongo.AuditLogDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MongoAuditLogRepository extends MongoRepository<AuditLogDocument, String> {
    List<AuditLogDocument> findByEmailOrderByTimestampDesc(String email);
}
