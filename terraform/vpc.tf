data "aws_vpc" "default" {
  default = true
}

data "aws_subnet" "default_us_east_1a" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }

  filter {
    name   = "availability-zone"
    values = ["us-east-1a"]
  }

  filter {
    name   = "default-for-az"
    values = ["true"]
  }
}

data "aws_subnet" "default_us_east_1b" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }

  filter {
    name   = "availability-zone"
    values = ["us-east-1b"]
  }

  filter {
    name   = "default-for-az"
    values = ["true"]
  }
}

data "aws_subnet" "default_us_east_1c" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }

  filter {
    name   = "availability-zone"
    values = ["us-east-1c"]
  }

  filter {
    name   = "default-for-az"
    values = ["true"]
  }
}

locals {
  default_subnet_ids = [
    data.aws_subnet.default_us_east_1a.id,
    data.aws_subnet.default_us_east_1b.id,
    data.aws_subnet.default_us_east_1c.id,
  ]
}
