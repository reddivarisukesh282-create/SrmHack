// ABI for MedAnnotate smart contract - only include the functions we use
export const MEDANNOTATE_ABI = [
  "function createTask(string memory _imageHash, string memory _description) external payable",
  "function submitAnnotation(uint256 _taskId, string memory _annotationHash) external",
  "function approveAnnotation(uint256 _taskId, uint256 _annotationIndex) external",
  "function rejectAnnotation(uint256 _taskId, uint256 _annotationIndex) external",
  "function getTask(uint256 _taskId) external view returns (tuple(uint256 id, address creator, string imageHash, string description, uint256 reward, uint8 status, uint256 createdAt))",
  "function getDoctorReputation(address _doctor) external view returns (uint256 completed, uint256 rejected, uint256 totalEarnings, bool isRegistered)",
  "function getAnnotationCount(uint256 _taskId) external view returns (uint256)",
  "function getAnnotation(uint256 _taskId, uint256 _index) external view returns (tuple(address doctor, string annotationHash, uint8 status, uint256 submittedAt))",
  "function taskCount() external view returns (uint256)",
  "function totalPayouts() external view returns (uint256)",
  "function getContractBalance() external view returns (uint256)",
  "function admins(address) external view returns (bool)",
  "function owner() external view returns (address)",
  "event TaskCreated(uint256 indexed taskId, address indexed creator, uint256 reward, string imageHash)",
  "event AnnotationSubmitted(uint256 indexed taskId, address indexed doctor, string annotationHash)",
  "event AnnotationApproved(uint256 indexed taskId, address indexed doctor, uint256 reward)",
  "event AnnotationRejected(uint256 indexed taskId, address indexed doctor)",
];

// Default contract address - update after deployment
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "";

// Network config
export const NETWORKS = {
  polygon_amoy: {
    chainId: "0x13882",
    chainName: "Polygon Amoy Testnet",
    rpcUrls: ["https://rpc-amoy.polygon.technology"],
    nativeCurrency: { name: "MATIC", symbol: "MATIC", decimals: 18 },
    blockExplorerUrls: ["https://amoy.polygonscan.com/"],
  },
  hardhat: {
    chainId: "0x7A69",
    chainName: "Hardhat Local",
    rpcUrls: ["http://127.0.0.1:8545"],
    nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
    blockExplorerUrls: [],
  },
};
