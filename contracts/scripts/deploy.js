const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying MedAnnotate contract...");

  const MedAnnotate = await hre.ethers.getContractFactory("MedAnnotate");
  const medAnnotate = await MedAnnotate.deploy();
  await medAnnotate.waitForDeployment();

  const address = await medAnnotate.getAddress();
  console.log(`✅ MedAnnotate deployed to: ${address}`);
  console.log(`📋 Owner: ${(await hre.ethers.getSigners())[0].address}`);
  console.log(`\n💡 Add this address to your frontend .env file:`);
  console.log(`VITE_CONTRACT_ADDRESS=${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
