module nft_minter::nft_minter;

use std::ascii::String;
use sui::display;
use sui::package;

public struct NFT has key, store {
    id: UID,
    name: String,
    description: String,
    image_url: String,
}

public struct NFT_MINTER has drop {}

fun init(otw: NFT_MINTER, ctx: &mut TxContext) {
    let keys = vector[b"name".to_string(), b"image_url".to_string(), b"description".to_string()];

    let values = vector[
        b"{name}".to_string(),
        b"{image_url}".to_string(),
        b"{description}".to_string(),
    ];

    let publisher = package::claim(otw, ctx);
    let mut display = display::new_with_fields<NFT>(
        &publisher,
        keys,
        values,
        ctx,
    );

    display.update_version();

    transfer::public_transfer(publisher, ctx.sender());
    transfer::public_transfer(display, ctx.sender());
}

public fun mint_nft(
    name: String,
    description: String,
    image_url: String,
    ctx: &mut TxContext,
): NFT {
    let nft = NFT {
        id: object::new(ctx),
        name,
        description,
        image_url,
    };

    nft
}
