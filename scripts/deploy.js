const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const Factory = await ethers.getContractFactory("JanaSewaFactory");
  const factory = await Factory.deploy();
  await factory.deployed();

  console.log("✅ Factory deployed to:", factory.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
