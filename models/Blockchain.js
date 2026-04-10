const crypto = require('crypto');

class Block {
  constructor(index, timestamp, data, previousHash = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.index +
          this.previousHash +
          this.timestamp +
          JSON.stringify(this.data)
      )
      .digest('hex');
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock() {
    return new Block(
      0,
      new Date().toISOString(),
      {
        message: 'Genesis Block - VoteChain Election Initialized'
      },
      '0'
    );
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(voteData) {
    const latestBlock = this.getLatestBlock();

    const newBlock = new Block(
      latestBlock.index + 1,
      new Date().toISOString(),
      voteData,
      latestBlock.hash
    );

    this.chain.push(newBlock);
    return newBlock;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return {
          valid: false,
          message: `Block ${currentBlock.index} hash mismatch`
        };
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return {
          valid: false,
          message: `Block ${currentBlock.index} previous hash mismatch`
        };
      }
    }

    return {
      valid: true,
      message: 'Blockchain is valid and untampered'
    };
  }

  getChain() {
    return this.chain;
  }

  getBlockByIndex(index) {
    return this.chain.find((block) => block.index === index);
  }

  getVoteCountForCandidate(candidateId) {
    let count = 0;

    for (let i = 1; i < this.chain.length; i++) {
      if (this.chain[i].data.candidateId === candidateId) {
        count++;
      }
    }

    return count;
  }
}

module.exports = {
  Block,
  Blockchain
};
