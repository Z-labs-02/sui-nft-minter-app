import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { Box, Button, Flex, Grid, Text, TextField } from '@radix-ui/themes';
import { useCallback, useState } from 'react';

interface Props { }
const MintForm = ({ }: Props) => {
  const [nftName, setNftName] = useState<string>('');
  const [nftDescription, setNftDescription] = useState<string>('');
  const [nftImage, setNftImage] = useState<string>('');
  const [txDigest, setTxDigest] = useState<string>('');
  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
  const account = useCurrentAccount();

  const handleNftNameChange = useCallback((e: any) => {
    setNftName(e.target.value);
  }, []);

  const handleNftDescriptionChange = useCallback((e: any) => {
    setNftDescription(e.target.value);
  }, []);

  const handleNftImageChange = useCallback((e: any) => {
    setNftImage(e.target.value);
  }, []);

  const handleSignTransaction = async () => {
    const PACKAGE_ID = "0x8488427439369fc7adfd929aa795b03de7ba12a4316fa3ea70d12109561e7934";

    try {
      const txb = new Transaction();
      const nft = txb.moveCall({
        target: `${PACKAGE_ID}::nft_minter::mint_nft`,
        arguments: [
          txb.pure.string(nftName),
          txb.pure.string(nftDescription),
          txb.pure.string(nftImage),
        ],
        typeArguments: [],
      })
      if (!account) {
        alert('Wallet not connected');
        return;
      }

      txb.transferObjects([nft], account.address);
      const resp = await signAndExecuteTransaction({
        transaction: txb,
      });
      setTxDigest(resp.digest);
    } catch (e) {
      if (e !== 'User rejected the request') return;
      alert(e);
    }
  };

  const resetForm = useCallback(() => {
    setNftName('');
    setNftDescription('');
    setNftImage('');
    setTxDigest('');
  }, []);

  return (
    <Grid gap="3" mt="7" width="50%" style={{ marginLeft: "auto", marginRight: "auto" }}>
      <Box>
        <Text>NFT Name</Text>
        <Flex direction="column" gap="3" maxWidth="250px">
          <TextField.Root variant="surface" value={nftName}
            onChange={handleNftNameChange}
            placeholder="Enter NFT Name" />
        </Flex>
      </Box>
      <Box>
        <Text>NFT Description</Text>
        <Flex direction="column" gap="3" maxWidth="250px">
          <TextField.Root variant="surface" value={nftDescription}
            onChange={handleNftDescriptionChange}
            placeholder="Enter NFT Description" />
        </Flex>
      </Box>
      <Box>
        <Text>NFT Image Url</Text>
        <Flex direction="column" gap="3" maxWidth="250px">
          <TextField.Root variant="surface" value={nftImage}
            onChange={handleNftImageChange}
            placeholder="Enter NFT Image Url" />
        </Flex>
      </Box>
      <Box className="ml-auto mt-10 w-fit">
        <Button variant="surface" onClick={handleSignTransaction}>Mint</Button>
      </Box>
      <Box>
        {txDigest && (
          <Grid gap="2">
            <Text>Your transaction digest: {txDigest}</Text>
            <Flex gap="2">
              <Button variant="surface" onClick={() => {
                navigator.clipboard.writeText(txDigest);
                alert('Transaction digest copied to clipboard');
              }}>Copy</Button>
              <Button variant="surface" onClick={() => resetForm()}>Reset</Button>
            </Flex>
          </Grid>
        )}
      </Box>
    </Grid>
  );
};

export default MintForm;