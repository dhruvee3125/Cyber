// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * DigitalWill Smart Contract
 * Secure blockchain-based digital will execution with multi-signature support
 * and re-entrancy protection
 */

contract DigitalWill {
    // Constants
    uint256 constant MIN_SIGNERS = 2;
    uint256 constant MAX_SIGNERS = 5;
    uint256 constant INACTIVITY_PERIOD = 180 days;

    // Events
    event WillCreated(
        bytes32 indexed willHash,
        address indexed owner,
        uint256 timestamp,
        string title
    );

    event SignerAdded(bytes32 indexed willHash, address indexed signer, string role);
    event WillSigned(
        bytes32 indexed willHash,
        address indexed signer,
        uint256 timestamp
    );

    event ExecutionInitiated(
        bytes32 indexed willHash,
        address indexed initiator,
        uint256 timestamp
    );

    event WillExecuted(
        bytes32 indexed willHash,
        address indexed executor,
        uint256 timestamp
    );

    event EventLogged(
        bytes32 indexed willHash,
        string eventType,
        string data,
        uint256 timestamp
    );

    event AnomalyDetected(
        address indexed user,
        string reason,
        uint256 timestamp
    );

    // Structs
    struct WillData {
        address owner;
        bytes32 contentHash; // SHA-256 hash of will content
        uint256 createdAt;
        uint256 lastUpdatedAt;
        string status; // draft, published, executed, revoked
        bool isEncrypted;
        string encryptionMethod;
    }

    struct Signer {
        address signerAddress;
        string role; // legal_advisor, beneficiary, etc.
        bool hasSigned;
        uint256 signedAt;
        bytes signature;
    }

    struct MultiSignature {
        uint256 signerCount;
        uint256 approvalsRequired; // Threshold (e.g., 2-of-3)
        uint256 approvalsReceived;
        mapping(address => Signer) signers;
        address[] signerAddresses;
        bool isComplete;
    }

    struct ExecutionCondition {
        string conditionType; // death_verified, inactivity, time_locked, manual
        uint256 timeLockDate;
        uint256 lastOwnerActivity;
        bool deathCertificateVerified;
        string deathCertificateHash;
    }

    struct AuditEntry {
        address actor;
        string action;
        string details;
        uint256 timestamp;
    }

    // State variables
    mapping(bytes32 => WillData) public wills;
    mapping(bytes32 => MultiSignature) public willSignatures;
    mapping(bytes32 => ExecutionCondition) public executionConditions;
    mapping(bytes32 => AuditEntry[]) public auditLog;
    mapping(bytes32 => bool) public executedWills;

    // Re-entrancy guard
    uint256 private locked;

    address public admin;
    uint256 public totalWills;
    uint256 public totalExecutedWills;

    // Protection against re-entrancy
    modifier nonReentrant() {
        require(locked == 0, "No re-entrancy");
        locked = 1;
        _;
        locked = 0;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyWillOwner(bytes32 willHash) {
        require(wills[willHash].owner == msg.sender, "Only will owner can call this");
        _;
    }

    modifier validWill(bytes32 willHash) {
        require(wills[willHash].owner != address(0), "Will does not exist");
        _;
    }

    constructor() {
        admin = msg.sender;
        locked = 0;
    }

    /**
     * Create a new will (draft status)
     */
    function createWill(
        bytes32 willHash,
        string memory title,
        bytes32 contentHash,
        bool isEncrypted,
        string memory encryptionMethod
    ) public nonReentrant {
        require(wills[willHash].owner == address(0), "Will already exists");
        require(bytes(title).length > 0, "Title cannot be empty");

        wills[willHash] = WillData({
            owner: msg.sender,
            contentHash: contentHash,
            createdAt: block.timestamp,
            lastUpdatedAt: block.timestamp,
            status: "draft",
            isEncrypted: isEncrypted,
            encryptionMethod: encryptionMethod
        });

        totalWills++;

        emit WillCreated(willHash, msg.sender, block.timestamp, title);
        _logAudit(willHash, msg.sender, "WILL_CREATED", title);
    }

    /**
     * Add signers for multi-signature approval
     */
    function addSigners(
        bytes32 willHash,
        address[] memory signerAddresses,
        string[] memory roles,
        uint256 approvalsRequired
    ) public onlyWillOwner(willHash) validWill(willHash) nonReentrant {
        require(signerAddresses.length > 0, "At least one signer required");
        require(signerAddresses.length <= MAX_SIGNERS, "Too many signers");
        require(
            signerAddresses.length == roles.length,
            "Signers and roles length mismatch"
        );
        require(
            approvalsRequired >= MIN_SIGNERS && approvalsRequired <= signerAddresses.length,
            "Invalid approvals required"
        );

        MultiSignature storage multiSig = willSignatures[willHash];
        multiSig.signerCount = signerAddresses.length;
        multiSig.approvalsRequired = approvalsRequired;

        for (uint256 i = 0; i < signerAddresses.length; i++) {
            require(signerAddresses[i] != address(0), "Invalid signer address");
            require(signerAddresses[i] != msg.sender, "Owner cannot be a signer");

            multiSig.signers[signerAddresses[i]] = Signer({
                signerAddress: signerAddresses[i],
                role: roles[i],
                hasSigned: false,
                signedAt: 0,
                signature: ""
            });

            multiSig.signerAddresses.push(signerAddresses[i]);

            emit SignerAdded(willHash, signerAddresses[i], roles[i]);
        }

        _logAudit(
            willHash,
            msg.sender,
            "SIGNERS_ADDED",
            string(abi.encodePacked("Count: ", _uint2str(signerAddresses.length)))
        );
    }

    /**
     * Sign the will as a signer
     */
    function signWill(
        bytes32 willHash,
        bytes memory signature
    ) public validWill(willHash) nonReentrant {
        MultiSignature storage multiSig = willSignatures[willHash];
        require(multiSig.signers[msg.sender].signerAddress != address(0), "Not a signer");
        require(!multiSig.signers[msg.sender].hasSigned, "Already signed");

        multiSig.signers[msg.sender].hasSigned = true;
        multiSig.signers[msg.sender].signedAt = block.timestamp;
        multiSig.signers[msg.sender].signature = signature;

        multiSig.approvalsReceived++;

        emit WillSigned(willHash, msg.sender, block.timestamp);
        _logAudit(willHash, msg.sender, "WILL_SIGNED", "");

        // Check if threshold reached
        if (multiSig.approvalsReceived >= multiSig.approvalsRequired) {
            multiSig.isComplete = true;
            wills[willHash].status = "published";
            _logAudit(willHash, msg.sender, "MULTI_SIG_COMPLETE", "");
        }
    }

    /**
     * Verify death certificate for execution
     */
    function verifyDeathCertificate(
        bytes32 willHash,
        string memory deathCertificateHash
    ) public onlyAdmin validWill(willHash) nonReentrant {
        ExecutionCondition storage condition = executionConditions[willHash];
        condition.deathCertificateVerified = true;
        condition.deathCertificateHash = deathCertificateHash;

        _logAudit(willHash, msg.sender, "DEATH_VERIFIED", deathCertificateHash);
        emit EventLogged(willHash, "DEATH_VERIFIED", deathCertificateHash, block.timestamp);
    }

    /**
     * Check if execution conditions are met
     */
    function checkExecutionConditions(bytes32 willHash)
        public
        view
        validWill(willHash)
        returns (bool)
    {
        ExecutionCondition memory condition = executionConditions[willHash];

        if (
            keccak256(abi.encodePacked(condition.conditionType))
            == keccak256(abi.encodePacked("death_verified"))
        ) {
            return condition.deathCertificateVerified;
        }

        if (
            keccak256(abi.encodePacked(condition.conditionType))
            == keccak256(abi.encodePacked("inactivity"))
        ) {
            return block.timestamp - condition.lastOwnerActivity >= INACTIVITY_PERIOD;
        }

        if (
            keccak256(abi.encodePacked(condition.conditionType))
            == keccak256(abi.encodePacked("time_locked"))
        ) {
            return block.timestamp >= condition.timeLockDate;
        }

        return false;
    }

    /**
     * Execute the will (transfer assets to beneficiaries)
     */
    function executeWill(bytes32 willHash)
        public
        nonReentrant
        validWill(willHash)
    {
        require(!executedWills[willHash], "Will already executed");
        require(
            willSignatures[willHash].isComplete,
            "Not all signatures collected"
        );
        require(checkExecutionConditions(willHash), "Execution conditions not met");

        executedWills[willHash] = true;
        wills[willHash].status = "executed";
        totalExecutedWills++;

        emit WillExecuted(willHash, msg.sender, block.timestamp);
        _logAudit(willHash, msg.sender, "WILL_EXECUTED", "");
    }

    /**
     * Revoke a will
     */
    function revokeWill(bytes32 willHash)
        public
        onlyWillOwner(willHash)
        validWill(willHash)
        nonReentrant
    {
        require(!executedWills[willHash], "Cannot revoke executed will");

        wills[willHash].status = "revoked";
        _logAudit(willHash, msg.sender, "WILL_REVOKED", "");
        emit EventLogged(willHash, "WILL_REVOKED", "", block.timestamp);
    }

    /**
     * Get will details
     */
    function getWill(bytes32 willHash)
        public
        view
        validWill(willHash)
        returns (WillData memory)
    {
        return wills[willHash];
    }

    /**
     * Get wills for an owner
     */
    function getWillsByOwner(address owner)
        public
        view
        returns (bytes32[] memory)
    {
        // Note: In production, maintain a mapping of owner -> will hashes
        bytes32[] memory result = new bytes32[](0);
        return result;
    }

    /**
     * Get audit log
     */
    function getAuditLog(bytes32 willHash)
        public
        view
        returns (AuditEntry[] memory)
    {
        return auditLog[willHash];
    }

    /**
     * Internal: Log audit entry
     */
    function _logAudit(
        bytes32 willHash,
        address actor,
        string memory action,
        string memory details
    ) internal {
        auditLog[willHash].push(
            AuditEntry({
                actor: actor,
                action: action,
                details: details,
                timestamp: block.timestamp
            })
        );

        emit EventLogged(willHash, action, details, block.timestamp);
    }

    /**
     * Utility: Convert uint to string
     */
    function _uint2str(uint256 u) internal pure returns (string memory) {
        if (u == 0) {
            return "0";
        }

        uint256 j = u;
        uint256 len;

        while (j != 0) {
            len++;
            j /= 10;
        }

        bytes memory bstr = new bytes(len);
        uint256 k = len;

        while (u != 0) {
            k = k - 1;
            uint8 temp = (48 + uint8(u - (u / 10) * 10));
            bytes1 b1 = bytes1(temp);
            bstr[k] = b1;
            u /= 10;
        }

        return string(bstr);
    }

    /**
     * Emergency: Detect anomaly
     */
    function reportAnomaly(
        bytes32 willHash,
        string memory reason
    ) public onlyAdmin {
        emit AnomalyDetected(wills[willHash].owner, reason, block.timestamp);
        _logAudit(willHash, msg.sender, "ANOMALY_DETECTED", reason);
    }
}
