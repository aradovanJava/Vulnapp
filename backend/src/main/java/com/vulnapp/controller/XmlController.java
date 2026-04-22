package com.vulnapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.w3c.dom.Document;
import org.w3c.dom.NodeList;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.ByteArrayInputStream;

@RestController
@RequestMapping("/api/xml")
public class XmlController {

    // VULN: XXE (XML External Entity) Injection
    // Exploit payload:
    // <?xml version="1.0"?>
    // <!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>
    // <data><value>&xxe;</value></data>
    @PostMapping("/parse")
    public ResponseEntity<String> parseXml(@RequestBody String xmlContent) {
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();

            // VULN: External entities NOT disabled — XXE possible
            // Fix would be: factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            // factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);

            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(new ByteArrayInputStream(xmlContent.getBytes()));

            // Extract and return parsed content including any resolved entity references
            NodeList values = doc.getElementsByTagName("value");
            StringBuilder result = new StringBuilder();
            for (int i = 0; i < values.getLength(); i++) {
                result.append(values.item(i).getTextContent()).append("\n");
            }

            return ResponseEntity.ok("Parsed values:\n" + result);
        } catch (Exception e) {
            // VULN: Full exception message returned — info disclosure
            return ResponseEntity.badRequest().body("XML parse error: " + e.getMessage());
        }
    }
}
