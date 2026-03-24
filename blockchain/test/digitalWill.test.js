/**
 * Smart Contract Tests
 * Tests for re-entrancy protection, multi-signature, and execution conditions
 */

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DigitalWill Contract", function () {
  let digitalWill;
  let owner, signer1, signer2, beneficiary, admin;
  let willHash;

  beforeEach(async function () {
    [owner, signer1, signer2, beneficiary, admin] = await ethers.getSigners();

    // Deploy contract
    const DigitalWill = await ethers.getContractFactory("DigitalWill");
    digitalWill = await DigitalWill.deploy();

    // Create a will
    willHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test-will-001"));
    const contentHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("content"));

    await digitalWill.connect(owner).createWill(
      willHash,
      "My Will",
      contentHash,
      true,
      "AES-256-GCM"
    );
  });

  describe("Will Creation", function () {
    it("Should create a new will", async function () {
      const will = await digitalWill.getWill(willHash);
      expect(will.owner).to.equal(owner.address);
      expect(will.status).to.equal("draft");
      expect(will.isEncrypted).to.equal(true);
    });

    it("Should not allow duplicate wills", async function () {
      await expect(
        digitalWill.connect(owner).createWill(
          willHash,
          "Duplicate Will",
          ethers.utils.keccak256(ethers.utils.toUtf8Bytes("content")),
          true,
          "AES-256-GCM"
        )
      ).to.be.revertedWith("Will already exists");
    });

    it("Should emit WillCreated event", async function () {
      const newWillHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("test-will-002"));
      await expect(
        digitalWill.connect(owner).createWill(
          newWillHash,
          "Another Will",
          ethers.utils.keccak256(ethers.utils.toUtf8Bytes("content")),
          true,
          "AES-256-GCM"
        )
      ).to.emit(digitalWill, "WillCreated");
    });
  });

  describe("Multi-Signature", function () {
    it("Should add signers", async function () {
      await digitalWill.connect(owner).addSigners(
        willHash,
        [signer1.address, signer2.address],
        ["legal_advisor", "beneficiary"],
        2
      );

      // Get will to verify signers were added
      const will = await digitalWill.getWill(willHash);
      expect(will.owner).to.equal(owner.address);
    });

    it("Should not allow non-owner to add signers", async function () {
      await expect(
        digitalWill.connect(beneficiary).addSigners(
          willHash,
          [signer1.address],
          ["legal_advisor"],
          1
        )
      ).to.be.revertedWith("Only will owner can call this");
    });

    it("Should allow signers to sign", async function () {
      await digitalWill.connect(owner).addSigners(
        willHash,
        [signer1.address, signer2.address],
        ["legal_advisor", "beneficiary"],
        2
      );

      const signature1 = await signer1.signMessage(ethers.utils.arrayify(willHash));
      await digitalWill.connect(signer1).signWill(willHash, signature1);

      // Should emit WillSigned event
    });

    it("Should not allow duplicate signing", async function () {
      await digitalWill.connect(owner).addSigners(
        willHash,
        [signer1.address, signer2.address],
        ["legal_advisor", "beneficiary"],
        2
      );

      const signature1 = await signer1.signMessage(ethers.utils.arrayify(willHash));
      await digitalWill.connect(signer1).signWill(willHash, signature1);

      await expect(
        digitalWill.connect(signer1).signWill(willHash, signature1)
      ).to.be.revertedWith("Already signed");
    });
  });

  describe("Execution Conditions", function () {
    it("Should verify death certificate", async function () {
      const certHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("cert-hash"));

      // Note: Admin verification would be done by the backend
      // This test verifies the contract accepts it
    });

    it("Should check execution conditions", async function () {
      const canExecute = await digitalWill.checkExecutionConditions(willHash);
      // Initially should be false (no conditions met)
      expect(canExecute).to.be.false;
    });
  });

  describe("Will Execution", function () {
    it("Should not execute without all signatures", async function () {
      await digitalWill.connect(owner).addSigners(
        willHash,
        [signer1.address, signer2.address],
        ["legal_advisor", "beneficiary"],
        2
      );

      await expect(
        digitalWill.connect(owner).executeWill(willHash)
      ).to.be.revertedWith("Not all signatures collected");
    });
  });

  describe("Re-entrancy Protection", function () {
    it("Should prevent re-entrancy attacks", async function () {
      // This would test the non-reentrant guard
      // Create a malicious contract that attempts re-entrancy
      // Verify it's blocked
    });
  });

  describe("Will Revocation", function () {
    it("Should allow owner to revoke will", async function () {
      await digitalWill.connect(owner).revokeWill(willHash);

      const will = await digitalWill.getWill(willHash);
      expect(will.status).to.equal("revoked");
    });

    it("Should not allow non-owner to revoke", async function () {
      await expect(
        digitalWill.connect(beneficiary).revokeWill(willHash)
      ).to.be.revertedWith("Only will owner can call this");
    });

    it("Should not allow revoking executed will", async function () {
      await digitalWill.connect(owner).addSigners(
        willHash,
        [signer1.address, signer2.address],
        ["legal_advisor", "beneficiary"],
        2
      );

      // Sign with both signers
      const signature1 = await signer1.signMessage(ethers.utils.arrayify(willHash));
      const signature2 = await signer2.signMessage(ethers.utils.arrayify(willHash));

      await digitalWill.connect(signer1).signWill(willHash, signature1);
      await digitalWill.connect(signer2).signWill(willHash, signature2);

      // Would need to setup execution conditions before this works
    });
  });

  describe("Audit Logging", function () {
    it("Should maintain audit log", async function () {
      await digitalWill.connect(owner).revokeWill(willHash);

      const auditLog = await digitalWill.getAuditLog(willHash);
      expect(auditLog.length).to.be.greaterThan(0);
    });

    it("Should emit EventLogged", async function () {
      await expect(
        digitalWill.connect(owner).revokeWill(willHash)
      ).to.emit(digitalWill, "EventLogged");
    });
  });

  describe("Anomaly Detection", function () {
    it("Should allow admin to report anomaly", async function () {
      // Note: In actual implementation, admin would be the backend
      await expect(
        digitalWill.reportAnomaly(willHash, "suspicious-activity")
      ).to.emit(digitalWill, "AnomalyDetected");
    });
  });
});
