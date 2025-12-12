import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("Deploying ConfidentialSalary contract...");
  console.log("Deployer address:", deployer);

  const deployment = await deploy("ConfidentialSalary", {
    from: deployer,
    args: [],
    log: true,
    autoMine: true,
  });

  console.log("✅ ConfidentialSalary deployed to:", deployment.address);
  console.log("Transaction hash:", deployment.transactionHash);
  console.log("Gas used:", deployment.receipt?.gasUsed.toString());
};

export default func;
func.tags = ["ConfidentialSalary"];


