const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NftCollection", function () {
  let nft, owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("NftCollection");
    nft = await NFT.deploy(
      "MyNFT",
      "MNFT",
      5,
      "https://example.com/metadata/"
    );
    await nft.deployed();
  });

  it("initial configuration is correct", async () => {
    expect(await nft.name()).to.equal("MyNFT");
    expect(await nft.symbol()).to.equal("MNFT");
    expect(await nft.maxSupply()).to.equal(5);
    expect(await nft.totalSupply()).to.equal(0);
  });

  it("only owner can mint", async () => {
    await expect(
      nft.connect(user1).safeMint(user1.address, 1)
    ).to.be.revertedWith("OwnableUnauthorizedAccount");
  });

  it("mints NFT correctly", async () => {
    await nft.safeMint(user1.address, 1);
    expect(await nft.ownerOf(1)).to.equal(user1.address);
    expect(await nft.totalSupply()).to.equal(1);
  });

  it("prevents double minting", async () => {
    await nft.safeMint(user1.address, 1);
    await expect(
      nft.safeMint(user1.address, 1)
    ).to.be.revertedWith("Token already minted");
  });

  it("transfers token correctly", async () => {
    await nft.safeMint(user1.address, 1);
    await nft.connect(user1).transferFrom(user1.address, user2.address, 1);

    expect(await nft.ownerOf(1)).to.equal(user2.address);
  });

  it("supports approvals", async () => {
    await nft.safeMint(user1.address, 1);
    await nft.connect(user1).approve(user2.address, 1);

    await nft.connect(user2).transferFrom(user1.address, user2.address, 1);

    expect(await nft.ownerOf(1)).to.equal(user2.address);
  });

  it("prevents minting beyond max supply", async () => {
    for (let i = 1; i <= 5; i++) {
      await nft.safeMint(user1.address, i);
    }

    await expect(
      nft.safeMint(user1.address, 6)
    ).to.be.revertedWith("Max supply reached");
  });

  it("returns tokenURI correctly", async () => {
    await nft.safeMint(user1.address, 1);
    expect(await nft.tokenURI(1)).to.equal(
      "https://example.com/metadata/1"
    );
  });
});
