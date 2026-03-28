// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title MedAnnotate
 * @dev Decentralized medical image annotation platform with automated payments
 * @notice Manages tasks, annotations, payments, and doctor reputation on-chain
 */
contract MedAnnotate {
    // ============ State Variables ============

    address public owner;
    uint256 public taskCount;
    uint256 public totalPayouts;

    // ============ Enums ============

    enum TaskStatus { Open, InProgress, Completed, Cancelled }
    enum AnnotationStatus { Pending, Approved, Rejected }

    // ============ Structs ============

    struct Task {
        uint256 id;
        address creator;
        string imageHash;
        string description;
        uint256 reward;
        TaskStatus status;
        uint256 createdAt;
    }

    struct Annotation {
        address doctor;
        string annotationHash;
        AnnotationStatus status;
        uint256 submittedAt;
    }

    struct DoctorProfile {
        uint256 completedTasks;
        uint256 rejectedTasks;
        uint256 totalEarnings;
        bool isRegistered;
    }

    // ============ Mappings ============

    mapping(uint256 => Task) public tasks;
    mapping(uint256 => Annotation[]) public taskAnnotations;
    mapping(uint256 => mapping(address => bool)) public hasSubmitted;
    mapping(address => DoctorProfile) public doctors;
    mapping(address => bool) public admins;

    // ============ Events ============

    event TaskCreated(uint256 indexed taskId, address indexed creator, uint256 reward, string imageHash);
    event AnnotationSubmitted(uint256 indexed taskId, address indexed doctor, string annotationHash);
    event AnnotationApproved(uint256 indexed taskId, address indexed doctor, uint256 reward);
    event AnnotationRejected(uint256 indexed taskId, address indexed doctor);
    event AdminAdded(address indexed admin);
    event AdminRemoved(address indexed admin);

    // ============ Modifiers ============

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == owner, "Only admin can call this");
        _;
    }

    modifier taskExists(uint256 _taskId) {
        require(_taskId > 0 && _taskId <= taskCount, "Task does not exist");
        _;
    }

    // ============ Constructor ============

    constructor() {
        owner = msg.sender;
        admins[msg.sender] = true;
    }

    // ============ Admin Functions ============

    function addAdmin(address _admin) external onlyOwner {
        admins[_admin] = true;
        emit AdminAdded(_admin);
    }

    function removeAdmin(address _admin) external onlyOwner {
        require(_admin != owner, "Cannot remove owner");
        admins[_admin] = false;
        emit AdminRemoved(_admin);
    }

    // ============ Task Functions ============

    /**
     * @dev Create a new annotation task with a reward pool
     * @param _imageHash IPFS/off-chain hash of the medical image
     * @param _description Description of what to annotate
     */
    function createTask(
        string memory _imageHash,
        string memory _description
    ) external payable onlyAdmin {
        require(msg.value > 0, "Reward must be greater than 0");
        require(bytes(_imageHash).length > 0, "Image hash required");

        taskCount++;
        tasks[taskCount] = Task({
            id: taskCount,
            creator: msg.sender,
            imageHash: _imageHash,
            description: _description,
            reward: msg.value,
            status: TaskStatus.Open,
            createdAt: block.timestamp
        });

        emit TaskCreated(taskCount, msg.sender, msg.value, _imageHash);
    }

    /**
     * @dev Get task details
     */
    function getTask(uint256 _taskId) external view taskExists(_taskId) returns (Task memory) {
        return tasks[_taskId];
    }

    // ============ Annotation Functions ============

    /**
     * @dev Submit an annotation for a task
     * @param _taskId ID of the task being annotated
     * @param _annotationHash Hash of the annotation data (stored off-chain)
     */
    function submitAnnotation(
        uint256 _taskId,
        string memory _annotationHash
    ) external taskExists(_taskId) {
        Task storage task = tasks[_taskId];
        require(task.status == TaskStatus.Open || task.status == TaskStatus.InProgress, "Task not accepting annotations");
        require(!hasSubmitted[_taskId][msg.sender], "Already submitted for this task");
        require(bytes(_annotationHash).length > 0, "Annotation hash required");

        // Register doctor if new
        if (!doctors[msg.sender].isRegistered) {
            doctors[msg.sender].isRegistered = true;
        }

        taskAnnotations[_taskId].push(Annotation({
            doctor: msg.sender,
            annotationHash: _annotationHash,
            status: AnnotationStatus.Pending,
            submittedAt: block.timestamp
        }));

        hasSubmitted[_taskId][msg.sender] = true;

        if (task.status == TaskStatus.Open) {
            task.status = TaskStatus.InProgress;
        }

        emit AnnotationSubmitted(_taskId, msg.sender, _annotationHash);
    }

    /**
     * @dev Approve an annotation and release payment to the doctor
     * @param _taskId ID of the task
     * @param _annotationIndex Index of the annotation in the task's annotation array
     */
    function approveAnnotation(
        uint256 _taskId,
        uint256 _annotationIndex
    ) external onlyAdmin taskExists(_taskId) {
        Task storage task = tasks[_taskId];
        require(_annotationIndex < taskAnnotations[_taskId].length, "Invalid annotation index");

        Annotation storage annotation = taskAnnotations[_taskId][_annotationIndex];
        require(annotation.status == AnnotationStatus.Pending, "Annotation already reviewed");
        require(task.reward > 0, "No reward available");

        annotation.status = AnnotationStatus.Approved;

        // Transfer reward to doctor
        uint256 reward = task.reward;
        task.reward = 0;
        task.status = TaskStatus.Completed;

        doctors[annotation.doctor].completedTasks++;
        doctors[annotation.doctor].totalEarnings += reward;
        totalPayouts += reward;

        (bool success, ) = payable(annotation.doctor).call{value: reward}("");
        require(success, "Payment transfer failed");

        emit AnnotationApproved(_taskId, annotation.doctor, reward);
    }

    /**
     * @dev Reject an annotation
     * @param _taskId ID of the task
     * @param _annotationIndex Index of the annotation
     */
    function rejectAnnotation(
        uint256 _taskId,
        uint256 _annotationIndex
    ) external onlyAdmin taskExists(_taskId) {
        require(_annotationIndex < taskAnnotations[_taskId].length, "Invalid annotation index");

        Annotation storage annotation = taskAnnotations[_taskId][_annotationIndex];
        require(annotation.status == AnnotationStatus.Pending, "Annotation already reviewed");

        annotation.status = AnnotationStatus.Rejected;
        doctors[annotation.doctor].rejectedTasks++;

        // Reopen task for other doctors
        tasks[_taskId].status = TaskStatus.Open;

        emit AnnotationRejected(_taskId, annotation.doctor);
    }

    // ============ View Functions ============

    /**
     * @dev Get doctor reputation profile
     */
    function getDoctorReputation(address _doctor) external view returns (
        uint256 completed,
        uint256 rejected,
        uint256 totalEarnings,
        bool isRegistered
    ) {
        DoctorProfile memory profile = doctors[_doctor];
        return (profile.completedTasks, profile.rejectedTasks, profile.totalEarnings, profile.isRegistered);
    }

    /**
     * @dev Get number of annotations for a task
     */
    function getAnnotationCount(uint256 _taskId) external view taskExists(_taskId) returns (uint256) {
        return taskAnnotations[_taskId].length;
    }

    /**
     * @dev Get specific annotation details
     */
    function getAnnotation(uint256 _taskId, uint256 _index) external view taskExists(_taskId) returns (Annotation memory) {
        require(_index < taskAnnotations[_taskId].length, "Invalid index");
        return taskAnnotations[_taskId][_index];
    }

    /**
     * @dev Check if contract has sufficient balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Emergency withdraw (owner only)
     */
    function emergencyWithdraw() external onlyOwner {
        (bool success, ) = payable(owner).call{value: address(this).balance}("");
        require(success, "Withdraw failed");
    }

    // Allow contract to receive ETH
    receive() external payable {}
}
