#! /bin/sh
rm -rf ./student/fluffy.exe
rm -rf ./target/release/fluffy.exe
cargo build --release
cp ./target/release/fluffy.exe ./student/fluffy.exe
python ./student/benchmark.py