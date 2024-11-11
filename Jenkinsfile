pipeline {
    agent any

    stages {
        stage('Checkout Code') {
            steps {
                checkout scm
            }
        }
        
        stage('Stop and Remove All Containers Using the Volume') {
            steps {
                script {
                    // List all containers to ensure everything is stopped and removed
                    def containersUsingVolume = sh(
                        script: "docker ps -aq --filter volume=backend-superrabbit_jenkins_home",
                        returnStdout: true
                    ).trim().split("\n")
                    
                    // Stop and remove all containers using the volume
                    containersUsingVolume.each { container ->
                        if (container) { // check to avoid empty string errors
                            sh "docker stop ${container} || true"
                            sh "docker rm ${container} || true"
                        }
                    }
                }
            }
        }

        stage('Remove Specific Docker Images') {
            steps {
                script {
                    def imagesToRemove = ['mohamedryad/nestjs-app:v1', 'postgres']
                    imagesToRemove.each { image ->
                        sh "docker rmi $image || true"
                    }
                }
            }
        }

        stage('Remove Docker Volume') {
            steps {
                script {
                    def volumeToRemove = 'backend-superrabbit_jenkins_home'
                    sh "docker volume rm $volumeToRemove || true"
                }
            }
        }

        stage('Remove Unused Networks') {
            steps {
                script {
                    sh 'docker network prune -f || true'
                }
            }
        }

        stage('Docker Compose Build and Start') {
            steps {
                script {
                    dir('/var/jenkins_home/workspace/backend-superrabbit/') {
                        sh 'docker-compose up --build -d --no-recreate --no-deps nestjs-app postgres'
                    }
                }
            }
        }

        stage('Push Docker Images with Docker-Compose') {
            steps {
                script {
                    withCredentials([usernamePassword(credentialsId: 'dockerhub', passwordVariable: 'DOCKERHUB_PASSWORD', usernameVariable: 'DOCKERHUB_USERNAME')]) {
                        sh 'echo $DOCKERHUB_PASSWORD | docker login -u $DOCKERHUB_USERNAME --password-stdin'
                        
                        dir('/var/jenkins_home/workspace/backend-superrabbit/') {
                            sh 'docker-compose push'
                        }
                    }
                }
            }
        }
    }
}

