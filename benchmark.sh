#! /bin/sh
rm -rf ./benchmark/fluffy.exe
rm -rf ./target/release/fluffy.exe
cargo build --release
cp ./target/release/fluffy.exe ./benchmark/fluffy.exe
python ./benchmark/benchmark.py