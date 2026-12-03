const main = async () => {
  const argv = process.argv.slice(2)
  switch (argv[0]) {
    case 'pull':
      await new Promise((resolve) => setTimeout(resolve, 500))
      process.exit(0)
      break
    case 'push':
      await new Promise((resolve) => setTimeout(resolve, 500))
      process.exit(0)
      break
    default:
      console.error(`unexpected git command ${argv[0]}`)
      process.exit(1)
  }
}

main()
