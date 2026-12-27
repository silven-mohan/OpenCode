
# Prime Number Series Generator

Nrange = int(input("Enter upto which number you want prime numbers: "))

if Nrange < 0:
    print("invalid limit")
    exit()

i = 2
count = 0

print(f"The Prime Numbers upto {Nrange} are: ", end='')

while i <= Nrange:
    j = 2
    flag = 0

    while j <= i/2:
        if i % j == 0:
            flag = 1
            break
        j += 1

    if flag == 0:
        print(i, end=' ')
        count += 1

    i += 1

if count == 0:
    print("No prime numbers found!")

print("\n")
