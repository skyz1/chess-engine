#! /bin/sh
cargo build --release
cp ./target/release/fluffy.exe ./student/fluffy.exe
python ./student/benchmark.py