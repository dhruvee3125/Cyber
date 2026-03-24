/**
 * Smart Contract Deployment Script
 */

const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying DigitalWill contract...");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Get contract factory
  const DigitalWill = await ethers.getContractFactory("DigitalWill");

  // Deploy contract
  const digitalWill = await DigitalWill.deploy();
  await digitalWill.deployed();

  console.log("DigitalWill deployed to:", digitalWill.address);

  // Verify on Etherscan (for testnets/mainnet)
  if (network.name !== "hardhat" && network.name !== "localhost") {
    console.log("Waiting for Etherscan verification...");
    await new Promise(resolve => setTimeout(resolve, 10000));

    try {
      await hre.run("verify:verify", {
        address: digitalWill.address,
        constructorArguments: [],
      });
      console.log("Contract verified on Etherscan");
    } catch (error) {
      console.error("Verification failed:", error);
    }
  }

  // Save deployment info
  const deploymentInfo = {
    contractAddress: digitalWill.address,
    deployer: deployer.address,
    network: network.name,
    deployedAt: new Date().toISOString(),
  };

  const fs = require("fs");
  fs.writeFileSync(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
