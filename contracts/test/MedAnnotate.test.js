const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MedAnnotate", function () {
  let medAnnotate;
  let owner, admin, doctor1, doctor2;
  const imageHash = "QmTestImageHash123";
  const description = "Annotate tumor regions in chest X-ray";
  const annotationHash = "QmAnnotationDataHash456";
  const reward = ethers.parseEther("0.1");

  beforeEach(async function () {
    [owner, admin, doctor1, doctor2] = await ethers.getSigners();
    const MedAnnotate = await ethers.getContractFactory("MedAnnotate");
    medAnnotate = await MedAnnotate.deploy();
    await medAnnotate.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await medAnnotate.owner()).to.equal(owner.address);
    });

    it("Should set owner as admin", async function () {
      expect(await medAnnotate.admins(owner.address)).to.be.true;
    });
  });

  describe("Admin Management", function () {
    it("Should add an admin", async function () {
      await medAnnotate.addAdmin(admin.address);
      expect(await medAnnotate.admins(admin.address)).to.be.true;
    });

    it("Should remove an admin", async function () {
      await medAnnotate.addAdmin(admin.address);
      await medAnnotate.removeAdmin(admin.address);
      expect(await medAnnotate.admins(admin.address)).to.be.false;
    });

    it("Should not allow non-owner to add admin", async function () {
      await expect(
        medAnnotate.connect(doctor1).addAdmin(admin.address)
      ).to.be.revertedWith("Only owner can call this");
    });
  });

  describe("Task Creation", function () {
    it("Should create a task with reward", async function () {
      await medAnnotate.createTask(imageHash, description, { value: reward });
      const task = await medAnnotate.getTask(1);
      expect(task.id).to.equal(1);
      expect(task.imageHash).to.equal(imageHash);
      expect(task.reward).to.equal(reward);
      expect(task.status).to.equal(0); // Open
    });

    it("Should emit TaskCreated event", async function () {
      await expect(medAnnotate.createTask(imageHash, description, { value: reward }))
        .to.emit(medAnnotate, "TaskCreated")
        .withArgs(1, owner.address, reward, imageHash);
    });

    it("Should reject task with 0 reward", async function () {
      await expect(
        medAnnotate.createTask(imageHash, description, { value: 0 })
      ).to.be.revertedWith("Reward must be greater than 0");
    });

    it("Should reject task from non-admin", async function () {
      await expect(
        medAnnotate.connect(doctor1).createTask(imageHash, description, { value: reward })
      ).to.be.revertedWith("Only admin can call this");
    });
  });

  describe("Annotation Submission", function () {
    beforeEach(async function () {
      await medAnnotate.createTask(imageHash, description, { value: reward });
    });

    it("Should submit an annotation", async function () {
      await medAnnotate.connect(doctor1).submitAnnotation(1, annotationHash);
      const annotation = await medAnnotate.getAnnotation(1, 0);
      expect(annotation.doctor).to.equal(doctor1.address);
      expect(annotation.annotationHash).to.equal(annotationHash);
      expect(annotation.status).to.equal(0); // Pending
    });

    it("Should not allow duplicate submissions", async function () {
      await medAnnotate.connect(doctor1).submitAnnotation(1, annotationHash);
      await expect(
        medAnnotate.connect(doctor1).submitAnnotation(1, "anotherHash")
      ).to.be.revertedWith("Already submitted for this task");
    });

    it("Should register doctor on first submission", async function () {
      await medAnnotate.connect(doctor1).submitAnnotation(1, annotationHash);
      const rep = await medAnnotate.getDoctorReputation(doctor1.address);
      expect(rep.isRegistered).to.be.true;
    });
  });

  describe("Annotation Approval & Payment", function () {
    beforeEach(async function () {
      await medAnnotate.createTask(imageHash, description, { value: reward });
      await medAnnotate.connect(doctor1).submitAnnotation(1, annotationHash);
    });

    it("Should approve and pay doctor", async function () {
      const balanceBefore = await ethers.provider.getBalance(doctor1.address);
      await medAnnotate.approveAnnotation(1, 0);
      const balanceAfter = await ethers.provider.getBalance(doctor1.address);
      expect(balanceAfter - balanceBefore).to.equal(reward);
    });

    it("Should update doctor reputation on approval", async function () {
      await medAnnotate.approveAnnotation(1, 0);
      const rep = await medAnnotate.getDoctorReputation(doctor1.address);
      expect(rep.completed).to.equal(1);
      expect(rep.totalEarnings).to.equal(reward);
    });

    it("Should mark task as completed", async function () {
      await medAnnotate.approveAnnotation(1, 0);
      const task = await medAnnotate.getTask(1);
      expect(task.status).to.equal(2); // Completed
    });
  });

  describe("Annotation Rejection", function () {
    beforeEach(async function () {
      await medAnnotate.createTask(imageHash, description, { value: reward });
      await medAnnotate.connect(doctor1).submitAnnotation(1, annotationHash);
    });

    it("Should reject annotation and reopen task", async function () {
      await medAnnotate.rejectAnnotation(1, 0);
      const task = await medAnnotate.getTask(1);
      expect(task.status).to.equal(0); // Open
    });

    it("Should update doctor rejected count", async function () {
      await medAnnotate.rejectAnnotation(1, 0);
      const rep = await medAnnotate.getDoctorReputation(doctor1.address);
      expect(rep.rejected).to.equal(1);
    });
  });
});
