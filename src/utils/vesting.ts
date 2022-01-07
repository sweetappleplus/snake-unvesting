// @ts-nocheck
import Web3 from "web3"
import { networks } from "../constants/networks"
import abi from "./abis/vestingAbi.json"
import db from "../database/models"

let tryCount = 0
export const vesting = async (users) => {
    const web3 = new Web3(networks.bsc_main)

    const vestingContract = new web3.eth.Contract(
        abi,
        "0xD091c84d43FaF449Cb41f88fe85c2Ae15Dab4400"
    )
    const pk = process.env.OWNER_PRIVATE_KEY
    const account = web3.eth.accounts.privateKeyToAccount('0x' + pk)

    web3.eth.accounts.wallet.add(account)
    web3.eth.defaultAccount = account.address
    const rejectedUsers = []
    for (const user of users) {
        try {
            const isAvailable = await vestingContract.methods.availableForUnvesting(user).call()
            console.log('user:', user, " = ", isAvailable, typeof isAvailable);
            if (isAvailable !== '0') {
                const res = await vestingContract.methods.unvestFor(user).send({
                    from: account.address,
                    gas: 500000,
                    gasPrice: 5000000000
                })

                if (res) {
                    console.log('Success: ', user);
                    const newLog = {
                        transactionHash: res.transactionHash,
                        blockNumber: res.blockNumber,
                        address: user,
                        timestamp: new Date().getTime(),
                        amount: res?.events?.Unvest?.returnValues.amount
                    }
                    await db.UnvestingLog.create(newLog)
                }
            }
        } catch (error) {
            console.log(error);
            rejectedUsers.push(user)
            const newLog = {
                transactionHash: error?.transactionHash,
                blockNumber: error?.blockNumber,
                // address: res?.events?.Unvest.address,
                timestamp: new Date().getTime(),
                // amount: res?.events?.Unvest?.returnValues.amount
            }
            if (error?.transactionHash) {
                await db.UnvestingLog.create(newLog)
            }
        }
    }
    console.log('Rejected users: ', rejectedUsers);
    if (tryCount === 10 && rejectedUsers.length) {
        return await db.UnvestingRejectedUsers.create({
            users: rejectedUsers,
            timestamp: new Date().getTime()
        })
    }
    if (rejectedUsers.length && tryCount < 10) {
        tryCount += 1
        return vesting(rejectedUsers)
    }
    if (!rejectedUsers.length) {
        return tryCount = 0
    }

}